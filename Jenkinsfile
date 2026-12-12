// Pipeline CI/CD ShopFlow : tests → images Docker → déploiement Kubernetes
pipeline {
    agent any

    environment {
        REGISTRY = 'docker.io/ouharmoch'
        IMAGE_TAG = "${env.GIT_COMMIT?.take(7) ?: 'latest'}"
    }

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    stages {
        stage('Backend : build et tests') {
            steps {
                sh 'mvn -B verify'
            }
            post {
                always { junit allowEmptyResults: true, testResults: '**/target/surefire-reports/*.xml' }
            }
        }

        stage('Frontend : tests et build') {
            steps {
                dir('frontend') {
                    sh 'npm ci'
                    sh 'npm test'
                    sh 'npm run build'
                }
            }
        }

        stage('Images Docker') {
            when { branch 'main' }
            steps {
                script {
                    def modules = [
                        'infrastructure/config-server', 'infrastructure/discovery-server', 'infrastructure/api-gateway',
                        'services/user-service', 'services/product-service', 'services/order-service',
                        'services/payment-service', 'services/notification-service'
                    ]
                    docker.withRegistry('https://index.docker.io/v1/', 'dockerhub-credentials') {
                        modules.each { module ->
                            // On ne reconstruit que les modules modifiés (et tous si le module commun change)
                            def changed = sh(returnStatus: true,
                                script: "git diff --quiet HEAD~1 HEAD -- ${module} shopflow-common pom.xml") != 0
                            if (changed) {
                                def name = module.tokenize('/').last()
                                def image = docker.build("${REGISTRY}/shopflow-${name}:${IMAGE_TAG}",
                                    "--build-arg MODULE=${module} -f docker/service.Dockerfile .")
                                image.push()
                                image.push('latest')
                            }
                        }
                        def front = docker.build("${REGISTRY}/shopflow-frontend:${IMAGE_TAG}", 'frontend')
                        front.push()
                        front.push('latest')
                    }
                }
            }
        }

        stage('Déploiement Kubernetes') {
            when { branch 'main' }
            steps {
                withKubeConfig(credentialsId: 'kubeconfig') {
                    sh 'kubectl apply -k k8s'
                    sh 'kubectl -n shopflow rollout restart deployment -l part-of=shopflow'
                    sh 'kubectl -n shopflow rollout status deployment/order-service --timeout=180s'
                }
            }
        }
    }

    post {
        success { echo "ShopFlow ${IMAGE_TAG} : pipeline réussi" }
        failure { echo 'Échec du pipeline : consultez les journaux de l\'étape en rouge' }
    }
}
