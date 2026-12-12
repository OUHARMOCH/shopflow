# syntax=docker/dockerfile:1.7
# Image commune à tous les modules Java : docker build --build-arg MODULE=services/order-service -f docker/service.Dockerfile .

FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY pom.xml .
COPY shopflow-common shopflow-common
COPY infrastructure infrastructure
COPY services services
ARG MODULE
# Le cache Maven est partagé entre les builds : seules les dépendances nouvelles sont téléchargées
RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -q -pl ${MODULE} -am -DskipTests package \
 && cp ${MODULE}/target/*.jar /workspace/app.jar

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S app && adduser -S app -G app
USER app
WORKDIR /app
COPY --from=build /workspace/app.jar app.jar
ENV JAVA_OPTS="-XX:MaxRAMPercentage=75 -XX:+UseG1GC"
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
